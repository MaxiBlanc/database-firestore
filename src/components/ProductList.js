import { useEffect, useState } from "react";
import { getProducts } from "../firebase/api";
import { ProductCard } from "./ProductCard";

export const ProductList = () => {
  const [Products, setProducts] = useState([]);

  const getLinks = async () => {
    const querySnapshot = await getProducts();
    // onGetLinks((querySnapshot) => {
    const docs = [];
    querySnapshot.forEach((doc) => {
      docs.push({ ...doc.data(), id: doc.id });
    });
    setProducts(docs);
    // });
  };

  useEffect(() => {
    getLinks();
  }, []);

  return (
    <>
      {Products.map((link) => (
        <div className="col-md-4" key={link.id}>
          <ProductCard link={link} />
        </div>
      ))}
    </>
  );
};
