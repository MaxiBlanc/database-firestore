import {
  collection,
  addDoc,
  updateDoc,
  onSnapshot,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
} from "firebase/firestore";
import { db } from "./config";

const productsCollection = "Products";
const ordersCollection = "Orders";

export const getClients = async () => {
  const clientsRef = collection(db, 'Clients');
  const clientSnapshot = await getDocs(clientsRef);
  const clientList = clientSnapshot.docs.map(doc => ({
    id: doc.id,
    name: doc.data().name,
  }));
  return clientList;
};

export const updateOrderStatus = async (orderId, status) => {
  try {
    const orderRef = db.collection("orders").doc(orderId); // Suponiendo que los pedidos están en la colección "orders"
    await orderRef.update(status); // Actualiza el campo de estado
  } catch (error) {
    console.error("Error actualizando el estado del pedido: ", error);
  }
};

export const saveClient = (clientData) =>
  addDoc(collection(db, "Clients"), clientData); // Cambia "Clients" por el nombre de la colección que quieras usar

// Funciones para productos
export const saveProduct = (newProduct) =>
  addDoc(collection(db, productsCollection), newProduct);

export const updateProduct = (id, updatedFields) =>
  updateDoc(doc(db, productsCollection, id), updatedFields);

export const onGetProduct = (callback) => {
  const unsub = onSnapshot(collection(db, productsCollection), callback);
  return unsub;
};

export const getProducts = () => getDocs(collection(db, productsCollection));

export const deleteProduct = (id) => deleteDoc(doc(db, productsCollection, id));

export const getProduct = (id) => getDoc(doc(db, productsCollection, id));

// Funciones para pedidos
export const saveOrder = (orderDetails) =>
  addDoc(collection(db, ordersCollection), orderDetails);

// Nueva función para obtener los pedidos
export const getOrders = () => getDocs(collection(db, ordersCollection));
