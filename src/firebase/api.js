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

const collectionName = "Products";

export const saveProduct = (newLink) =>
  addDoc(collection(db, collectionName), newLink);

export const updateProduct = (id, updatedFields) =>
  updateDoc(doc(db, collectionName, id), updatedFields);

export const onGetLinks = (callback) => {
  const unsub = onSnapshot(collection(db, collectionName), callback);
  return unsub;
};

export const getProducts = () => getDocs(collection(db, collectionName));

export const deleteProduct = (id) => deleteDoc(doc(db, collectionName, id));

export const getProduct = (id) => getDoc(doc(db, collectionName, id));
