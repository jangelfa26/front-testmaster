import 'bootstrap/dist/css/bootstrap.min.css';
import { AuthProveedor } from '@/contexto/AuthContexto';

export const metadata = {
    title: 'TestMaster',
    description: 'Plataforma de gestión de tests educativos',
};

export default function RootLayout({ children }) {
    return (
        <html lang="es">
            <head>
                <link
                    rel="stylesheet"
                    href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
                />
            </head>
            <body>
                <AuthProveedor>
                    {children}
                </AuthProveedor>
                <script
                    src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
                    async
                ></script>
            </body>
        </html>
    );
}