import { Metadata } from "next";
import { ReactNode } from "react";
import { Container } from "react-bootstrap";
import { getHeadMetadata } from "../../utils/SSRUtils";
import Search from "../../components/Search/Search";

export const metadata: Metadata = getHeadMetadata("Flipping Guides");

export default function GuidesLayout({ children }: { children: ReactNode }) {
    return (
        <Container>
            <Search />
            {children}
        </Container>
    );
}
