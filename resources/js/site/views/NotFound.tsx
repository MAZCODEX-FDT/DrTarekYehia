import { Button, Container } from '../components/primitives';
import { useSite } from '../context';

export default function NotFound() {
    const { u } = useSite();
    return (
        <section className="grid min-h-[80vh] place-items-center pt-32">
            <Container className="text-center">
                <p className="font-display text-grad text-[10rem] leading-none">404</p>
                <p className="text-ink/60 mt-4 text-xl">{u('notFound')}</p>
                <div className="mt-10">
                    <Button to="/">{u('goHome')}</Button>
                </div>
            </Container>
        </section>
    );
}
