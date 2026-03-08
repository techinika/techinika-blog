import { Author } from "@/types/users";
import Link from "next/link";

export function AuthorList({
  mainAuthor,
  contributors = [],
}: {
  mainAuthor?: Author;
  contributors?: { author: Author }[];
}) {
  const authors = mainAuthor
    ? [{ author: mainAuthor }, ...contributors]
    : contributors;

  if (!authors.length) return <>Techinika Staff</>;

  return (
    <>
      {authors.map((author, index) => {
        const isLast = index === authors.length - 1;
        const isSecondLast = index === authors.length - 2;

        return (
          <span key={author.author.username}>
            <Link
              href={`/author/${author.author.username}`}
              className="hover:underline"
            >
              {author.author.name}
            </Link>

            {!isLast && authors.length > 2 && !isSecondLast && ", "}
            {!isLast && isSecondLast && " and "}
          </span>
        );
      })}
    </>
  );
}
