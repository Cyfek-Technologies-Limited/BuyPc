import theme from "./snapshot/theme.json";
import "./globals.css";

export const metadata = {
  title: "BuyPC | Laptop Store",
  description: "Shop laptops by brand at BuyPC.",
};

export default function Layout({ children }) {
  return (
    <html lang="en-US" suppressHydrationWarning>
      <head>
        {theme.styles.map(({ id, href, css, media }, index) =>
          href ? <link key={index} id={id} rel="stylesheet" href={href} media={media} /> :
            <style key={index} id={id} media={media} dangerouslySetInnerHTML={{ __html: css }} />
        )}
      </head>
      <body className={theme.bodyClass} suppressHydrationWarning>{children}</body>
    </html>
  );
}
