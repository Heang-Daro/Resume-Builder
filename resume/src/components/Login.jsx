import React, { useContext, useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import InputBox from './InputBox.jsx';
import { UserContext } from '../context/userContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Auth } from '../util/auth.js';
import { toast } from 'react-hot-toast';
import { validateEmail } from '../helper/validateEmail.js';

const Login = ({ setCurrentPage }) => {
  const { updateUser } = useContext(UserContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handlerLogin = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!validateEmail(normalizedEmail)) {
      toast.error("Invalid email format");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    const loginPromise = Auth.Login({ email: normalizedEmail, password });

    toast.promise(loginPromise, {
      loading: 'Logging in...',
      success: <b>Logged in!</b>,
      error: <b>Incorrect Email or Password.</b>,
    });

    try {
      const response = await loginPromise;
      const { token } = response;

      if (token) {
        setCurrentPage('');
        updateUser(response, token);
        navigate('/dashboad');
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-gradient-secordary-mult p-6 rounded-xl shadow-lg">
      <form className="space-y-4" onSubmit={handlerLogin}>
        <InputBox icon={<Mail />} placeholder="Email" required={true} value={email} onChange={(e) => setEmail(e.target.value)} />
        <InputBox icon={<Lock />} placeholder="Password" type="password" required={true} value={password} onChange={(e) => setPassword(e.target.value)} />
        <button
          type="submit"
          className="w-full bg-gradient-primary text-amber-300 font-bold py-2 rounded-lg hover:bg-blue-700"
        >
          Login
        </button>

        <div className="justify-center flex">
          <span className="text-zinc-500 text-sm m-2">Don't have an account?</span>
          <button
            type="button"
            className="underline text-blue-500 hover:text-blue-600 cursor-pointer"
            onClick={() => { setCurrentPage('register'); }}
          >
            Sign up
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;