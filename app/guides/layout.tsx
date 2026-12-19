import { Metadata } from "next";
import Link from "next/link";
import { ReactNode } from "react";
import { Container } from "react-bootstrap";
import { getHeadMetadata } from "../../utils/SSRUtils";
import Search from "../../components/Search/Search";

export const metadata: Metadata = getHeadMetadata("Flipping Guides");

export default function GuidesLayout({ children }: { children: ReactNode }) {
    return (
        <Container>
            <Search />
            <p>
                <Link href="/guides">Flipping Guides</Link>
            </p>
            {children}
        </Container>
    );
}
