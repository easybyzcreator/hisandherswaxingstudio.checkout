import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  updateDoc,
  getDoc,
  setDoc,
  Timestamp
} from "firebase/firestore";
import { db } from "./firebase";
import { Service, Customer, Transaction, MonthlyReport } from "./types";

// Services
export const getServices = async (): Promise<Service[]> => {
  const querySnapshot = await getDocs(collection(db, "services"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
};

export const addService = async (service: Omit<Service, 'id'>) => {
  const docRef = await addDoc(collection(db, "services"), service);
  return docRef.id;
};

export const deleteService = async (id: string) => {
  await deleteDoc(doc(db, "services", id));
};

// Customers
export const getCustomers = async (): Promise<Customer[]> => {
  const querySnapshot = await getDocs(collection(db, "customers"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
};

export const searchCustomers = async (searchTerm: string): Promise<Customer[]> => {
  const customers = await getCustomers();
  const lowerTerm = searchTerm.toLowerCase();
  return customers.filter(c => 
    c.name.toLowerCase().includes(lowerTerm) || 
    c.phone.includes(searchTerm)
  ).slice(0, 10);
};

export const addCustomer = async (customer: Omit<Customer, 'id'>) => {
  const docRef = await addDoc(collection(db, "customers"), customer);
  return docRef.id;
};

export const deleteCustomer = async (id: string) => {
  await deleteDoc(doc(db, "customers", id));
};

// Transactions
export const addTransaction = async (transactionData: any) => {
  const { customer_id, customer_data, date, ...rest } = transactionData;
  let final_customer_id = customer_id;
  const transactionDate = date || new Date().toISOString();

  if (!customer_id && customer_data) {
    const custRef = await addDoc(collection(db, "customers"), {
      ...customer_data,
      last_visit: transactionDate
    });
    final_customer_id = custRef.id;
  } else if (customer_id) {
    await updateDoc(doc(db, "customers", customer_id), {
      last_visit: transactionDate
    });
  }

  const docRef = await addDoc(collection(db, "transactions"), {
    ...rest,
    customer_id: final_customer_id,
    date: transactionDate
  });
  return docRef.id;
};

export const getCustomerHistory = async (customerId: string): Promise<Transaction[]> => {
  const q = query(
    collection(db, "transactions"), 
    where("customer_id", "==", customerId)
  );
  const querySnapshot = await getDocs(q);
  const transactions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
  // Sort in memory to avoid index requirement
  return transactions.sort((a, b) => b.date.localeCompare(a.date));
};

export const getMonthlyReports = async (): Promise<MonthlyReport[]> => {
  const querySnapshot = await getDocs(collection(db, "transactions"));
  const transactions = querySnapshot.docs.map(doc => doc.data());
  
  const reportsMap: Record<string, MonthlyReport> = {};

  transactions.forEach((t: any) => {
    const month = t.date.substring(0, 7); // YYYY-MM
    if (!reportsMap[month]) {
      reportsMap[month] = {
        month,
        total_services: 0,
        total_tips: 0,
        total_gift_cards: 0,
        total_vouchers: 0,
        grand_total: 0,
        count: 0
      };
    }
    reportsMap[month].total_services += t.total_services || 0;
    reportsMap[month].total_tips += t.tip || 0;
    reportsMap[month].total_gift_cards += t.gift_card || 0;
    reportsMap[month].total_vouchers += t.voucher || 0;
    reportsMap[month].grand_total += t.total || 0;
    reportsMap[month].count += 1;
  });

  return Object.values(reportsMap).sort((a, b) => b.month.localeCompare(a.month));
};

export const deleteTransaction = async (id: string) => {
  await deleteDoc(doc(db, "transactions", id));
};

export const getAllTransactions = async (): Promise<Transaction[]> => {
  const querySnapshot = await getDocs(collection(db, "transactions"));
  const transactions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
  return transactions.sort((a, b) => b.date.localeCompare(a.date));
};

// Auth
export const login = async (password: string): Promise<boolean> => {
  const docRef = doc(db, "settings", "password");
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return docSnap.data().value === password;
  } else {
    // Initial password if not set
    if (password === "1234") {
      await setDoc(docRef, { value: "1234" });
      return true;
    }
  }
  return false;
};

export const getQRCodes = async (): Promise<Record<string, string>> => {
  const docRef = doc(db, "settings", "qrcodes");
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as Record<string, string>;
  }
  return {
    VENMO: "https://i.ibb.co/KcQyPcmx/patitour-2026-02-24-T083419-435.png",
    ZELLE: "https://i.ibb.co/dsLhtL5G/patitour-2026-02-24-T083310-222.png",
    PAYPAL: "https://i.ibb.co/zVQbczzv/6bb4fc95-bd17-4e26-a965-5ada9a8a7438.jpg"
  };
};

export const updateQRCode = async (method: string, base64Image: string) => {
  const docRef = doc(db, "settings", "qrcodes");
  await setDoc(docRef, { [method]: base64Image }, { merge: true });
};

export const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
  const isCorrect = await login(currentPassword);
  if (isCorrect) {
    await updateDoc(doc(db, "settings", "password"), { value: newPassword });
    return true;
  }
  return false;
};
