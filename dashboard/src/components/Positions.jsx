import { useState, useEffect } from "react";
import axios from "axios";
import { VerticalGraph } from "./VerticalGraph";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const Positions = () => {
  const [allPositions, setAllPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/allPositions`);
      if (res.data.success) {
        setAllPositions(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching positions:", err);
      setError("Failed to load positions");
    } finally {
      setLoading(false);
    }
  };

  const labels = allPositions.map((stock) => stock.name);

  const data = {
    labels,
    datasets: [
      {
        label: "Position Value",
        data: allPositions.map((stock) => stock.price * stock.qty),
        backgroundColor: "rgba(65, 132, 243, 0.5)",
      },
    ],
  };

  if (loading) {
    return (
      <div className="positions">
        <h3 className="title">Loading positions...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="positions">
        <h3 className="title">Error</h3>
        <p style={{ color: "#ff5722" }}>{error}</p>
      </div>
    );
  }

  return (
    <>
      <h3 className="title">Positions ({allPositions.length})</h3>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg.</th>
              <th>LTP</th>
              <th>P&amp;L</th>
              <th>Chg.</th>
            </tr>
          </thead>
          <tbody>
            {allPositions.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>
                  No open positions.
                </td>
              </tr>
            ) : (
              allPositions.map((stock, index) => {
                const curValue = stock.price * stock.qty;
                const isProfit = curValue - stock.avg * stock.qty >= 0.0;
                const profClass = isProfit ? "profit" : "loss";
                const dayClass = stock.isLoss ? "loss" : "profit";

                return (
                  <tr key={index}>
                    <td>{stock.product}</td>
                    <td>{stock.name}</td>
                    <td>{stock.qty}</td>
                    <td>{stock.avg?.toFixed(2)}</td>
                    <td>{stock.price?.toFixed(2)}</td>
                    <td className={profClass}>
                      {(curValue - stock.avg * stock.qty).toFixed(2)}
                    </td>
                    <td className={dayClass}>{stock.day}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {allPositions.length > 0 && <VerticalGraph data={data} />}
    </>
  );
};

export default Positions;
