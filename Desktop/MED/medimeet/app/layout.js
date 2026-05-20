import "./globals.css";

export const metadata = {
  title: "MediMeet - Book Doctor Appointments Online",
  description: "Connect with top healthcare professionals. Book appointments, manage your health records, and get the care you deserve with MediMeet.",
  keywords: "doctor appointments, healthcare, medical consultation, online booking, telemedicine",
  authors: [{ name: "MediMeet Team" }],
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
  openGraph: {
    title: "MediMeet - Book Doctor Appointments Online",
    description: "Connect with top healthcare professionals. Book appointments, manage your health records, and get the care you deserve.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "MediMeet - Book Doctor Appointments Online",
    description: "Connect with top healthcare professionals. Book appointments, manage your health records, and get the care you deserve.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
