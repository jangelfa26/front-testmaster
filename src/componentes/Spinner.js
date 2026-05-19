export default function Spinner({ texto = 'Cargando...' }) {
    return (
        <div className="d-flex flex-column align-items-center justify-content-center"
             style={{ minHeight: '60vh', gap: 12 }}>
            <div className="spinner-border text-primary" style={{ width: 36, height: 36 }}
                 role="status">
                <span className="visually-hidden">Cargando</span>
            </div>
            <span style={{ fontSize: 14, color: '#6c757d' }}>{texto}</span>
        </div>
    );
}