import Link from "next/link";

interface CardLinkProps {
  href: string;
  title: string;
  children?: React.ReactNode;
}


function CardLink({ href, title, children }: CardLinkProps) {
  return (
    <li>
      <Link
        href={href}
        className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-gray-200 p-3 hover:bg-gray-50"
      >
        <span className="w-full truncate font-semibold" title={title}>
          {title}
        </span>
        {children}
      </Link>
    </li>
  );
}

export default CardLink;
