export default function AppLogo() {
    return (
        <>
            <img src="/images/brand/logo.png" alt="" className="size-8 rounded-full bg-white object-contain" />
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold">Dr. Tarek Yehia</span>
                <span className="text-muted-foreground truncate text-xs">Website CMS</span>
            </div>
        </>
    );
}
