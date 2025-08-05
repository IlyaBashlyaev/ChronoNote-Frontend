import {createBrowserRouter} from 'react-router-dom';
import './App.css';
import './css/Homepage.css';
import './css/Login.css';
import './js/fontawesome.min.js';

import Homepage from "./components/homepage/Homepage.jsx";
import SignUp from "./components/login/SignUp.jsx";
import SignIn from "./components/login/SignIn.jsx";
import ErrorPage from "./components/ErrorPage.jsx";

const App = createBrowserRouter([
    {
        path: '/',
        element: <Homepage/>
    },
    {
        path: '/sign-up',
        element: <SignUp/>
    },
    {
        path: '/sign-in',
        element: <SignIn/>
    },
    {
        path: '*',
        element: <ErrorPage/>
    }
]);

export default App;
