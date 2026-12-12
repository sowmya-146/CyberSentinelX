import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Card from "../components/Card";
import Input from "../components/Input";
import Button from "../components/Button";

import { loginUser } from "../api/auth";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!username.trim()) {
      setError("Username is required");
      return;
    }

    if (!password.trim()) {
      setError("Password is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await loginUser(
        username,
        password
      );

      login(data.access_token);

      console.log("Login Successful");

      navigate("/dashboard");

    } catch (err) {

      setError(
        err.message || "Login Failed"
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">

      <Card>

        <div className="text-center mb-8">

          <h1 className="text-4xl font-bold text-cyan-400">
            Cyber Sentinel X
          </h1>

          <p className="text-slate-400 mt-2">
            Security Operations,
            Risk & Compliance Platform
          </p>

        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 rounded-lg p-3 mb-5">
            {error}
          </div>
        )}

        <div className="space-y-5">

          <Input
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
          />

          <Input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <Button onClick={handleLogin}>

            {loading
              ? "Signing In..."
              : "Sign In"}

          </Button>

        </div>

        <p className="text-center text-slate-500 text-sm mt-8">

          Secure Login Portal

        </p>

      </Card>

    </div>
  );
}

export default Login;