import { createContext, useState, useContext } from 'react';
import axios from "../axios-client.js";

const StateContext = createContext({
    user: null,
    token: null,
    setUser: () => {},
    setToken: () => {}
});

export const ContextProvider = ({children}) => {
    const [user, setUser] = useState({});
    const [token, _setToken] = useState(localStorage.getItem('ACCESS_TOKEN'));

    const setToken = (token) => {
        _setToken(token);
        if (token) localStorage.setItem('ACCESS_TOKEN', token);
        else localStorage.removeItem('ACCESS_TOKEN');
    };

    if (!user.name)
        axios.get('/user', {withCredentials: false}).then(user => setUser(user.data));

    return (
        <StateContext.Provider value={{
            user,
            token,
            setUser,
            setToken
        }}>
            {children}
        </StateContext.Provider>
    );
};

export const use_state_context = () => useContext(StateContext);
