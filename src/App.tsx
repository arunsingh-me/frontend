import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [policyId, setPolicyId] = useState("");
  const [stage, setStage] = useState("");
  const [isCompleted, setIsCompleted] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [health, setHealth] = useState("");
  const [subscriptionEmail, setSubscriptionEmail] = useState("");
  const [subscriptionMessage, setSubscriptionMessage] = useState("");

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch("/api/health");
        const data = await response.json();
        setHealth(data.status);
      } catch (err) {
        setHealth("Error");
      }
    };
    checkHealth();
  }, []);

  const fetchPolicyStatus = async () => {
    if (!policyId) {
      setError("Please enter a Policy ID.");
      return;
    }
    setError("");
    setStage("");
    setIsCompleted(null);

    try {
      const stageResponse = await fetch(`/api/policies/${policyId}/stage`);
      if (stageResponse.ok) {
        const stageData = await stageResponse.json();
        setStage(stageData);
      } else {
        setError("Could not fetch policy stage. Please check the Policy ID.");
        setStage("");
      }

      const completedResponse = await fetch(
        `/api/policies/${policyId}/completed`
      );
      if (completedResponse.ok) {
        const completedData = await completedResponse.json();
        setIsCompleted(completedData);
      } else {
        setIsCompleted(null);
      }
    } catch (err) {
      setError("An error occurred while fetching the policy status.");
      console.error(err);
    }
  };

  const clearCache = async () => {
    if (!policyId) {
      setError("Please enter a Policy ID to clear its cache.");
      return;
    }
    try {
      await fetch(`/api/policies/${policyId}/cache`, { method: "DELETE" });
      alert("Cache cleared successfully!");
    } catch (err) {
      setError("Failed to clear cache.");
      console.error(err);
    }
  };

  const handleSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriptionEmail) {
      setSubscriptionMessage("Please enter an email.");
      return;
    }
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subscriptionEmail, policyId: "general" }),
      });
      const data = await response.json();
      setSubscriptionMessage(data.message);
    } catch (err) {
      setSubscriptionMessage("Subscription failed.");
      console.error(err);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Insurance Application Tracker</h1>
        <p>API Status: {health}</p>
        <div className="card">
          <input
            type="text"
            value={policyId}
            onChange={(e) => setPolicyId(e.target.value)}
            placeholder="Enter Policy ID (e.g., 123, 456)"
          />
          <button onClick={fetchPolicyStatus}>Track Status</button>
          <button onClick={clearCache}>Clear Cache</button>
        </div>
        {error && <p className="error">{error}</p>}
        {stage && (
          <div className="status">
            <h2>Policy Status for ID: {policyId}</h2>
            <p>
              <strong>Current Stage:</strong> {stage}
            </p>
            {isCompleted !== null && (
              <p>
                <strong>Completed:</strong> {isCompleted ? "Yes" : "No"}
              </p>
            )}
          </div>
        )}
        <div className="subscription-card">
          <h2>Subscribe for Notifications</h2>
          <form onSubmit={handleSubscription}>
            <input
              type="email"
              value={subscriptionEmail}
              onChange={(e) => setSubscriptionEmail(e.target.value)}
              placeholder="Enter your email"
            />
            <button type="submit">Subscribe</button>
          </form>
          {subscriptionMessage && <p>{subscriptionMessage}</p>}
        </div>
      </header>
    </div>
  );
}

export default App;
