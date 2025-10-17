// import {
//   collection,
//   addDoc,
//   updateDoc,
//   onSnapshot,
//   deleteDoc,
//   doc,
//   getDoc,
//   getDocs,
// } from "firebase/firestore";
// import { db } from "./config";


// const productsCollection = "Products";
// const ordersCollection = "Orders";

// // Función para obtener los clientes
// export const getClients = async () => {
//   const clientsRef = collection(db, 'Clients');
//   const clientSnapshot = await getDocs(clientsRef);
//   const clientList = clientSnapshot.docs.map(doc => ({
//     id: doc.id,
//     name: doc.data().name,
//   }));
//   return clientList;
// };

// // Función para actualizar el estado del pedido
// export const updateOrderStatus = async (orderId, status) => {
//   try {
//     const orderRef = doc(db, "Orders", orderId); // Usando la nueva sintaxis modular
//     await updateDoc(orderRef, status); // Actualiza el campo de estado
//   } catch (error) {
//     console.error("Error actualizando el estado del pedido: ", error);
//   }
// };


// // Función para guardar un cliente
// export const saveClient = (clientData) =>
//   addDoc(collection(db, "Clients"), clientData); // Cambia "Clients" por el nombre de la colección que quieras usar

// // Funciones para productos
// export const saveProduct = (newProduct) =>
//   addDoc(collection(db, productsCollection), newProduct);

// export const updateProduct = async (productId, updatedData) => {
//   const productRef = doc(db, "Products", productId); // Referencia al documento del producto
//   await updateDoc(productRef, updatedData); // Actualiza el documento con los nuevos datos
// };

// export const onGetProduct = (callback) => {
//   const unsub = onSnapshot(collection(db, productsCollection), callback);
//   return unsub;
// };

// export const getProducts = () => getDocs(collection(db, productsCollection));

// export const deleteProduct = (id) => deleteDoc(doc(db, productsCollection, id));

// export const getProduct = (id) => getDoc(doc(db, productsCollection, id));

// // Funciones para pedidos

// // Función para guardar un pedido y devolver el id generado
// export const saveOrder = async (orderDetails) => {
//   try {
//     const docRef = await addDoc(collection(db, ordersCollection), orderDetails);
//     return docRef.id; // Devuelve el id del documento recién creado
//   } catch (error) {
//     console.error("Error al guardar el pedido: ", error);
//   }
// };

// // Función para obtener la cantidad total de pedidos
// export const getOrdersCount = async () => {
//   try {
//     const ordersCollectionRef = collection(db, ordersCollection);
//     const querySnapshot = await getDocs(ordersCollectionRef);
//     return querySnapshot.size; // Esto devuelve la cantidad de pedidos en la colección
//   } catch (error) {
//     console.error("Error al obtener la cantidad de pedidos: ", error);
//     return 0;
//   }
// };

// // Función para obtener un pedido por su ID único asignado por Firebase
// export const getOrderById = async (parentOrderId, orderId) => {
//   // Verifica si parentOrderId y orderId tienen valores válidos
//   if ( !orderId) {
//     throw new Error("El ID principal o el ID del pedido no está definido o es inválido.");
//   }

//   console.log("Buscando el pedido con ID:", orderId); // Verificación adicional

//   try {
//     // Ruta completa al pedido específico
//     const orderRef = doc(db, `Orders/${orderId}`);
//     const docSnap = await getDoc(orderRef);

//     if (!docSnap.exists()) {
//       throw new Error("Pedido no encontrado");
//     }

//     return docSnap.data(); // Retornamos los datos del pedido
//   } catch (error) {
//     console.error("Error al obtener los detalles del pedido:", error);
//     throw error; // Lanza el error para manejarlo donde llames a esta función
//   }
// };

// // Función para obtener todos los pedidos
// export const getOrders = async () => {
//   try {
//     const ordersRef = collection(db, ordersCollection);
//     const querySnapshot = await getDocs(ordersRef);
//     return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })); // Devuelve todos los pedidos con sus respectivos ids
   

//   } catch (error) {
//     console.error("Error al obtener los pedidos: ", error);
//     return [];
//   }
// };

// export const getOrders2 = async () => {
//   try {
//     const ordersRef = collection(db, "Orders");
//     const querySnapshot = await getDocs(ordersRef);
    
//     querySnapshot.docs.forEach(doc => {
//       console.log(doc);  // Verifica qué contiene 'doc'
//     });

//     const orders = querySnapshot.docs.map(doc => ({
//       id: doc.id,
//       ...doc.data(),
//     }));

//     console.log("Pedidos obtenidos:", orders);
//     return orders;
//   } catch (error) {
//     console.error("Error al obtener los pedidos:", error);
//     return [];
//   }
// };

// export const getBrands = () => getDocs(collection(db, "brands"));


import {
  collection,
  addDoc,
  updateDoc,
  onSnapshot,
  deleteDoc,
  doc,
  getDoc,
  getDocs, // Lo mantenemos solo para casos muy específicos
} from "firebase/firestore";
import { db } from "./config";

// --- COLECCIONES ---
const productsCollection = "Products";
const ordersCollection = "Orders";
const clientsCollection = "Clients";
const brandsCollection = "brands";

// ==================================================================
// FUNCIONES OBSOLETAS (YA NO DEBERÍAN USARSE)
// ==================================================================
// Las siguientes funciones (getProducts, getOrders, getBrands, getClients)
// han sido reemplazadas por consultas con `onSnapshot` directamente en los
// componentes de React. Este nuevo método es mucho más eficiente porque
// solo pide los datos necesarios y los mantiene actualizados en tiempo real,
// reduciendo drásticamente las lecturas a la base de datos.

/*
export const getClients = () => getDocs(collection(db, clientsCollection));
export const getProducts = () => getDocs(collection(db, productsCollection));
export const getOrders = () => getDocs(collection(db, ordersCollection));
export const getBrands = () => getDocs(collection(db, brandsCollection));
*/

// ==================================================================
// FUNCIONES ÚTILES (PARA OPERACIONES DE ESCRITURA O LECTURA ÚNICA)
// Estas funciones son eficientes y deben conservarse.
// ==================================================================

// --- Clientes ---
export const saveClient = (clientData) =>
  addDoc(collection(db, clientsCollection), clientData);

// --- Productos ---
export const saveProduct = (newProduct) =>
  addDoc(collection(db, productsCollection), newProduct);

export const updateProduct = (productId, updatedData) =>
  updateDoc(doc(db, productsCollection, productId), updatedData);

export const deleteProduct = (id) =>
  deleteDoc(doc(db, productsCollection, id));

// Obtener UN solo producto por su ID (eficiente, 1 lectura)
export const getProduct = (id) => getDoc(doc(db, productsCollection, id));

// --- Pedidos ---
export const saveOrder = (orderDetails) =>
  addDoc(collection(db, ordersCollection), orderDetails);

export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, ordersCollection, orderId), status);

// Obtener UN solo pedido por su ID (eficiente, 1 lectura)
export const getOrderById = (orderId) => {
  if (!orderId) {
    throw new Error("El ID del pedido no está definido.");
  }
  return getDoc(doc(db, ordersCollection, orderId));
};

// --- FUNCIÓN DE ALTO COSTO (Usar con precaución) ---

// Esta función lee TODOS los documentos de la colección de pedidos
// solo para contarlos. Es muy costosa en lecturas.
// Úsala solo si es absolutamente necesario y en pantallas de acceso restringido (admin).
export const getOrdersCount = async () => {
  try {
    const ordersCollectionRef = collection(db, ordersCollection);
    const querySnapshot = await getDocs(ordersCollectionRef);
    return querySnapshot.size;
  } catch (error) {
    console.error("Error al obtener la cantidad de pedidos: ", error);
    return 0;
  }
};