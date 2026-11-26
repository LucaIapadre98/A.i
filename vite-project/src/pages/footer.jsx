import { useState, useEffect } from "react"

export default function Footer (){
    const [ secondi, setSecondi] = useState(0);
    const [ interval, setInterval] = useState(0);
    useEffect(() => {
        const interval= setInterval(() => {
            setInterval(secondi => secondi + 1);
        }, 1000);
        return () =>setInterval(interval);

    }, [interval])
    return(
        <div className="container">
            <h2>Io sono il Footer</h2>
            <p onClick={() => setSecondi(secondi)}>{secondi} secondi</p>
        </div>
    )
}