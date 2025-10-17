// import { initializeApp } from "firebase/app";
// import { getFirestore } from "firebase/firestore";
// import { getAuth } from "firebase/auth";

// const  apiKey = process.env.REACT_APP_apiKey;
// const  authDomain = process.env.REACT_APP_authDomain;
// const  projectId = process.env.REACT_APP_projectId;
// const  storageBucket = process.env.REACT_APP_storageBucket;
// const  messagingSenderId = process.env.REACT_APP_messagingSenderId;
// const  appId = process.env.REACT_APP_appId;


// // Your web app's Firebase configuration
// var firebaseConfig = {
//   // Paste Your keys here
//   apiKey: apiKey,
//   authDomain: authDomain,
//   projectId: projectId,
//   storageBucket: storageBucket,
//   messagingSenderId: messagingSenderId,
//   appId: appId
// };
// // Initialize Firebase
// initializeApp(firebaseConfig);

// const app = initializeApp(firebaseConfig);

// export const db = getFirestore(app);
// export const auth = getAuth(app);

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Las variables de entorno se leen directamente en el objeto de configuración.
const firebaseConfig = {
  apiKey: process.env.REACT_APP_apiKey,
  authDomain: process.env.REACT_APP_authDomain,
  projectId: process.env.REACT_APP_projectId,
  storageBucket: process.env.REACT_APP_storageBucket,
  messagingSenderId: process.env.REACT_APP_messagingSenderId,
  appId: process.env.REACT_APP_appId
};

// Se inicializa Firebase UNA SOLA VEZ.
const app = initializeApp(firebaseConfig);

// Se exportan los servicios que se usarán en el resto de la aplicación.
export const db = getFirestore(app);
export const auth = getAuth(app);
