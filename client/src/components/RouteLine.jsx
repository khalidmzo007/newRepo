// from -> to with the two dots (used on the cards + my trips)
export default function RouteLine({ from, to, fromNote, toNote }) {
    return (
        <>
            <div className="route">
                <div className="route-stop">
                    <span className="route-dot"></span>
                    <div>
                        <div className="route-place">{from}</div>
                        {fromNote && <div className="route-note">{fromNote}</div>}
                    </div>
                </div>
                <div className="route-stop">
                    <span className="route-dot end"></span>
                    <div>
                        <div className="route-place">{to}</div>
                        {toNote && <div className="route-note">{toNote}</div>}
                    </div>
                </div>
            </div>
        </>
    )
}
