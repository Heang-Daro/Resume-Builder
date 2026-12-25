import React, { useContext, useState } from 'react';
import InputBox from './InputBox.jsx'
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Unlock } from 'lucide-react'
import { UserContext } from '../context/userContext.jsx'
import { toast } from 'react-hot-toast';
import { validateEmail } from '../helper/validateEmail.js'
import { Auth } from '../util/auth.js'

const Register = ({ setCurrentPage }) => {
  const { updateUser } = useContext(UserContext);
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onHandlerSingup = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!validateEmail(normalizedEmail)) {
      const msg = "Invalid email format";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (password.length < 8) {
      const msg = "Password must be at least 8 characters";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (password !== confirmPassword) {
      const msg = "Passwords don't match";
      setError(msg);
      toast.error(msg);
      return;
    }

    setError('');
    setIsSubmitting(true);
    const promise = Auth.Register({
      username: name.trim(),
      email: normalizedEmail,
      password: password
    });
    toast.promise(promise, {
      loading: 'Registering...',
      success: <b>Registered!</b>,
      error: (err) => <b>{err?.message || 'Registration failed'}</b>,
    });
    try {
      const data = await promise;
      if (data) {
        updateUser(data, data.token);
        setCurrentPage?.("");
        navigate('/dashboad');
      }
    } catch (err) {
      console.log(err);
      const msg = err?.message || err?.response?.data?.message || "Registration failed";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gradient-secordary-mult shadow-green-400 p-6 rounded-xl shadow-lg">
      <form className="space-y-4 " onSubmit={onHandlerSingup}>
        <InputBox placeholder="Username" icon={<User />} required={true}
          onChange={(e) => setName(e.target.value)}
          value={name}
        />
        <InputBox placeholder="Email" icon={<Mail />} required={true}
          onChange={(e) => setEmail(e.target.value)}
          value={email}
        />
        <InputBox placeholder="Password min 8" value={password} icon={<Lock />} type='password' required={true} pwIc={false}
          onChange={(e) => setPassword(e.target.value)}
        />
        <InputBox placeholder="Confirm password" value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          type='password' required={true} pwIc={false}
          icon={(password === confirmPassword && confirmPassword.length > 0) ?
            <Unlock className='text-blue-500' /> : <Lock className={`${confirmPassword.length > 0 ? "text-amber-500" : ""}`} />}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-primary text-yellow-300 font-bold py-2 rounded-lg hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Registering...' : 'Register'}
        </button>

        <div className="justify-center flex">
          <span className="text-zinc-500 text-sm m-2">Already have an account?</span>
          <button
            type="button"
            className="underline text-blue-500 hover:text-blue-600 cursor-pointer"
            onClick={() => { setCurrentPage('login') }}
          >
            Sign in
          </button>
        </div>
      </form>
    </div>
  );
};

export default Register;