import {Link, Navigate} from "react-router-dom";
import Button from "../Button.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";
import {createRef, useState} from "react";
import axiosClient from "../../axios-client.js";

export default function SignIn() {
    const {token, setUser, setToken} = use_state_context();
    if (token) return <Navigate to="/"/>;

    const email_ref = createRef(),
          password_ref = createRef(),
          [errors, setErrors] = useState(null);

    const sign_in = event => {
        event.preventDefault();
        setErrors(null);

        const data = {
            email: email_ref.current.value,
            password: password_ref.current.value
        };

        axiosClient.post('/sign-in', data, {withCredentials: false})
            .then(({data}) => {
                setUser(data.user);
                setToken(data.token);
            })
            .catch(error => {
                const response = error.response;
                if (response && response.status === 422) {
                    if (response.data.errors)
                        setErrors(response.data.errors);
                    else
                        setErrors({email: [response.data.message]});
                }
            })
    };

    return (
        <main className="login flex flex-center">
            <form className="flex" onSubmit={sign_in}>
                <h1>Sign in</h1>
                {errors && <div className="error flex">
                    {Object.keys(errors).map(key => (
                        <p key={key}>{errors[key][0]}</p>
                    ))}
                </div>}
                <input ref={email_ref} name="email" type="email" placeholder="Email"/>
                <input ref={password_ref} name="password" type="password" placeholder="Password"/>
                <Button text="Sign in" fa_icon="right-to-bracket" bg_color="blue"></Button>
                <p>Never registered before? <Link to="/sign-up">Sign up</Link></p>
            </form>
        </main>
    );
}
