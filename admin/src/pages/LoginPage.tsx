import { useState } from "react";
import type { FormEvent } from "react";
import { FiLock, FiMail } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import styles from "./LoginPage.module.scss";

const LoginPage = () => {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('admin@ruhshona.uz');
  const [password, setPassword] = useState('Admin123!');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await login({ email, password });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className={styles.wrapper}>
      <section className={styles.card} data-card>
        <header>
          <h1>Ruhshona admin paneli</h1>
          <p>Kirish uchun login va parolni kiriting</p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label>
            <span>Email</span>
            <div className={styles.inputWrapper}>
              <FiMail />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@ruhshona.uz"
                required
                autoComplete="email"
              />
            </div>
          </label>

          <label>
            <span>Parol</span>
            <div className={styles.inputWrapper}>
              <FiLock />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="********"
                required
                autoComplete="current-password"
              />
            </div>
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Yuklanmoqda...' : 'Kirish'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default LoginPage;
