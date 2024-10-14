import { deleteProduct } from "../firebase/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./ProductCard.css";

export function ProductCard({ link }) {
  const navigate = useNavigate();

  const onDeleteLink = async (id) => {
    if (window.confirm("are you sure you want to delete this link?")) {
      await deleteProduct(id);
      toast("Link Removed Successfully", {
        type: "error",
        autoClose: 2000,
      });
    }
  };
  const handleRefresh = () => {
    setTimeout(() => {
      window.location.reload(); // Recargar la página después de 2 segundos
  }, 2000);
};

  return (
    <div
      className="card mb-3 card-Product"
      key={link.id}
      onClick={() => navigate(`/edit/${link.id}`)}
    >
      <div className="card-body">
        <div className="d-flex justify-content-end">
          <button
            className="btn btn-danger btn-sm d-flex align-items-center"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteLink(link.id);
              handleRefresh("/");
            }}
          >
            <i className="material-icons">close</i>
          </button>
        </div>
      <div className="d-flex justify-content-center">
          <h4>{link.name}</h4>
          </div>
       {/* <a href={link.url} target="_blank" rel="noopener noreferrer">
          Go to Product
          </a> */}
          <div className="d-flex justify-content-center">
    <img src={link.img} alt="Descripción de la imagen" className="img-fluid fixed-size-img" />
          </div>
    <div className="d-flex justify-content-center">
          <h4>Stock: {link.stock}</h4>
    </div>
      </div>
    </div>
  );
}
