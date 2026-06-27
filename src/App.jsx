import {createBrowserRouter} from 'react-router-dom';
import './scss/App.scss';
import './scss/Homepage.scss';
import './scss/Login.scss';
import './js/fontawesome.min.js';

import Homepage from "./components/homepage/Homepage.jsx";
import SignUp from "./components/login/SignUp.jsx";
import SignIn from "./components/login/SignIn.jsx";
import ToggleChannel from "./components/homepage/ToggleChannel.jsx";
import ErrorPage from "./components/ErrorPage.jsx";

const App = createBrowserRouter([
    {
        path: '/',
        element: <Homepage/>
    },
    {
        path: '/c',
        element: <ToggleChannel/>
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
