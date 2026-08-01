import React, { createContext, useState, useContext } from 'react';

const PersonaContext = createContext();

export const usePersona = () => useContext(PersonaContext);

export const PersonaProvider = ({ children }) => {
  const [persona, setPersona] = useState('researcher'); // default persona: researcher, investor, government

  return (
    <PersonaContext.Provider value={{ persona, setPersona }}>
      {children}
    </PersonaContext.Provider>
  );
};
