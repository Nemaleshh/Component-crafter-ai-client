import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/errors';
import AuthForm from './AuthForm';

export default function Login() {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
    }
  };

  return (
    <AuthForm
      title="Login to Crafter"
      error={error}
      onSubmit={handleSubmit}
      submitLabel="Login"
      fields={[
        { label: 'Email', type: 'email', value: email, onChange: setEmail },
        { label: 'Password', type: 'password', value: password, onChange: setPassword },
      ]}
      switchText="Don't have an account?"
      switchTo="/register"
      switchLabel="Register"
    />
  );
}
