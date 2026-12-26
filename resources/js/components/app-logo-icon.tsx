import icons from "@/assets/icons";

export default function AppLogoIcon() {
    return (
        <img
            src={icons.shopbag}
            alt={`${icons.shopbag} logo`}
            loading="lazy"
            className="size-full object-contain"
        />
    );
}
