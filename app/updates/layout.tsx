import { ReactNode } from "react";
import { Container } from "react-bootstrap";
import Search from "../../components/Search/Search";

export default function UpdatesLayout({ children }: { children: ReactNode }) {
    return (
        <Container>
            <Search />
            {children}
        </Container>
    );
}
