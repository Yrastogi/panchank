import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [location, setLocation] = useState('Varanasi');
  const [userName, setUserName] = useState('Aditya Sharma');
  const [userSign, setUserSign] = useState('Leo');

  return (
    <AppContext.Provider value={{
      location, setLocation,
      userName, setUserName,
      userSign, setUserSign,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);