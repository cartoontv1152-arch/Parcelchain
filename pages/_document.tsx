import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="description" content="ParcelChain - Decentralized parcel tracking on Polygon blockchain. Immutable, transparent, and secure shipment tracking." />
        <meta name="keywords" content="parcel tracking, blockchain, polygon, shipment, logistics, delivery tracking" />
        <meta name="author" content="ParcelChain" />
        <meta property="og:title" content="ParcelChain - Blockchain Parcel Tracking" />
        <meta property="og:description" content="Track your parcels on the blockchain with immutable records" />
        <meta property="og:type" content="website" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

