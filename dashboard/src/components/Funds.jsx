import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const Funds = () => {
  const [funds, setFunds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null); // 'add' or 'withdraw'
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchFunds();
  }, []);

  const fetchFunds = async () => {
    try {
      const res = await axios.get(`${API_URL}/user/funds`);
      if (res.data.success) {
        setFunds(res.data.data.funds);
      }
    } catch (err) {
      console.error("Error fetching funds:", err);
      setMessage("Failed to fetch funds");
    } finally {
      setLoading(false);
    }
  };

  const handleFundAction = (type) => {
    setModalType(type);
    setShowModal(true);
    setAmount("");
    setMessage("");
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setMessage("Please enter a valid amount");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const endpoint = modalType === "add" ? "/user/add-funds" : "/user/withdraw-funds";
      const res = await axios.post(`${API_URL}${endpoint}`, {
        amount: parseFloat(amount)
      });

      if (res.data.success) {
        setMessage(`✓ ${modalType === "add" ? "Funds added" : "Withdrawal successful"}`);
        setFunds(res.data.data.funds);
        setTimeout(() => {
          setShowModal(false);
          setAmount("");
          setMessage("");
        }, 1500);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || `Failed to ${modalType} funds`;
      setMessage(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const FundsModal = () => (
    <div className="funds-modal-overlay" onClick={() => !submitting && setShowModal(false)}>
      <div className="funds-modal" onClick={(e) => e.stopPropagation()}>
        <h2>{modalType === "add" ? "Add Funds" : "Withdraw Funds"}</h2>
        <div className="form-group">
          <label>Amount (₹)</label>
          <input
            type="number"
            min="1"
            max={modalType === "add" ? "1000000" : funds}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            disabled={submitting}
          />
          <small>
            {modalType === "add" 
              ? "Max: ₹10,00,000" 
              : `Available: ₹${funds.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`}
          </small>
        </div>
        {message && (
          <div className={`message ${message.startsWith("✓") ? "success" : "error"}`}>
            {message}
          </div>
        )}
        <div className="modal-buttons">
          <button 
            onClick={() => setShowModal(false)} 
            disabled={submitting}
            className="btn-cancel"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit} 
            disabled={submitting}
            className="btn-submit"
          >
            {submitting ? "Processing..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="funds">
        <p>Instant, zero-cost fund transfers with UPI </p>
        <button 
          className="btn btn-green"
          onClick={() => handleFundAction("add")}
        >
          Add funds
        </button>
        <button 
          className="btn btn-blue"
          onClick={() => handleFundAction("withdraw")}
        >
          Withdraw
        </button>
      </div>

      <div className="row">
        <div className="col">
          <span>
            <p>Equity</p>
          </span>

          <div className="table">
            <div className="data">
              <p>Available margin</p>
              <p className="imp colored">
                {loading ? "Loading..." : funds.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="data">
              <p>Used margin</p>
              <p className="imp">0.00</p>
            </div>
            <div className="data">
              <p>Available cash</p>
              <p className="imp">
                {loading ? "Loading..." : funds.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </p>
            </div>
            <hr />
            <div className="data">
              <p>Opening Balance</p>
              <p>100,000.00</p>
            </div>
            <div className="data">
              <p>Payin</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>SPAN</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>Delivery margin</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>Exposure</p>
              <p>0.00</p>
            </div>
            <hr />
            <div className="data">
              <p>Total Collateral</p>
              <p>0.00</p>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="commodity">
            <p>You don&apos;t have a commodity account</p>
            <Link className="btn btn-blue">Open Account</Link>
          </div>
        </div>
      </div>

      {showModal && <FundsModal />}
    </>
  );
};

export default Funds;
