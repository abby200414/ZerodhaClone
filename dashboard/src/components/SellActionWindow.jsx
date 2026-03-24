import { useState, useContext } from "react";
import axios from "axios";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const SellActionWindow = ({ uid }) => {
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(0.0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { closeSellWindow } = useContext(GeneralContext);

  const handleSellClick = async () => {
    if (stockQuantity <= 0 || stockPrice <= 0) {
      setError("Please enter valid quantity and price");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(`${API_URL}/newOrder`, {
        name: uid,
        qty: Number(stockQuantity),
        price: Number(stockPrice),
        mode: "SELL",
      });

      if (response.data.success) {
        closeSellWindow();
        alert("Sell order placed successfully!");
      } else {
        setError(response.data.message || "Failed to place order");
      }
    } catch (err) {
      console.error("Error placing sell order:", err);
      setError(err.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = () => {
    closeSellWindow();
  };

  const proceedsAmount = stockQuantity * stockPrice;

  return (
    <div className="container" id="sell-window" draggable="true">
      <div className="regular-order">
        <div className="order-header">
          <span className="stock-name">{uid}</span>
          <span className="exchange-tag sell">NSE</span>
        </div>

        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              min="1"
              onChange={(e) => setStockQuantity(e.target.value)}
              value={stockQuantity}
              disabled={loading}
            />
          </fieldset>
          <fieldset>
            <legend>Price</legend>
            <input
              type="number"
              name="price"
              id="price"
              step="0.05"
              min="0.01"
              onChange={(e) => setStockPrice(e.target.value)}
              value={stockPrice}
              disabled={loading}
            />
          </fieldset>
        </div>
      </div>

      <div className="buttons">
        <span>Proceeds ₹{proceedsAmount.toFixed(2)}</span>
        <div>
          <button
            className="btn btn-red"
            onClick={handleSellClick}
            disabled={loading}
          >
            {loading ? "Processing..." : "Sell"}
          </button>
          <button
            className="btn btn-grey"
            onClick={handleCancelClick}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default SellActionWindow;
