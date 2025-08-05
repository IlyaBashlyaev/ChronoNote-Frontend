import {useState, createRef} from "react";
import {Link, Navigate} from "react-router-dom";
import axiosClient from "../../axios-client.js";
import Button from "../Button.jsx";
import {use_state_context} from "../../context/ContextProvider.jsx";

export default function SignUp() {
    const {token, setUser, setToken} = use_state_context();
    if (token) return <Navigate to="/"/>;

    const name_ref = createRef(),
          email_ref = createRef(),
          password_ref = createRef(),
          password_confirmation_ref = createRef(),
          [errors, setErrors] = useState(null);

    const sign_up = event => {
        event.preventDefault();
        setErrors(null);

        const data = {
            name: name_ref.current.value,
            email: email_ref.current.value,
            password: password_ref.current.value,
            password_confirmation: password_confirmation_ref.current.value
        };

        axiosClient.post('/sign-up', data, {withCredentials: false})
            .then(({data}) => {
                setUser(data.user);
                setToken(data.token);
            })
            .catch(error => {
                const response = error.response;
                if (response && response.status === 422)
                    setErrors(response.data.errors);
            })
    };

    return (
        <main className="login flex flex-center">
            <form className="flex" onSubmit={sign_up}>
                <h1>Sign up</h1>
                {errors && <div className="error flex">
                    {Object.keys(errors).map(key => (
                        <p key={key}>{errors[key][0]}</p>
                    ))}
                </div>}
                <input ref={name_ref} name="name" placeholder="Name"/>
                <input ref={email_ref} name="email" type="email" placeholder="Email"/>
                <input ref={password_ref} name="password" type="password" placeholder="Password"/>
                <input ref={password_confirmation_ref} name="password_confirmation" type="password" placeholder="Password confirmation"/>
                <Button text="Sign up" fa_icon="right-to-bracket" bg_color="blue"></Button>
                <p>Already registered? <Link to="/sign-in">Sign in</Link></p>
            </form>
        </main>
    );
}
