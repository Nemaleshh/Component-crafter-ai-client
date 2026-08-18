import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/errors';
import AuthForm from './AuthForm';

export default function Register() {
  const { register } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    }
  };

  return (
    <AuthForm
      title="Create an Account"
      error={error}
      onSubmit={handleSubmit}
      submitLabel="Register"
      fields={[
        { label: 'Name', type: 'text', value: name, onChange: setName },
        { label: 'Email', type: 'email', value: email, onChange: setEmail },
        { label: 'Password', type: 'password', value: password, onChange: setPassword },
      ]}
      switchText="Already have an account?"
      switchTo="/login"
      switchLabel="Login"
    />
  );
}
