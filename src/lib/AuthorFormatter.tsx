import { Author } from "@/types/users";
import Link from "next/link";

export function AuthorList({
  mainAuthor,
  contributors = [],
}: {
  mainAuthor?: Author | null;
  contributors?: { author: Author | null }[];
}) {
  const authors = mainAuthor
    ? [{ author: mainAuthor }, ...contributors]
    : contributors;

  if (!authors.length) return <>Techinika Team</>;

  return (
    <>
      {authors.map((author, index) => {
        const isLast = index === authors.length - 1;
        const isSecondLast = index === authors.length - 2;

        // Check if author exists and is active
        const isActive =
          Boolean(author.author?.name?.trim()) &&
          author.author?.active !== false;
        const authorName = isActive ? author.author!.name : "Techinika Team";
        const authorUsername = isActive ? author.author?.username : null;

        return (
          <span key={authorUsername || `inactive-${index}`}>
            {authorUsername ? (
              <Link
                href={`/author/${authorUsername}`}
                className="hover:underline"
              >
                {authorName}
              </Link>
            ) : (
              <span>{authorName}</span>
            )}

            {!isLast && authors.length > 2 && !isSecondLast && ", "}
            {!isLast && isSecondLast && " and "}
          </span>
        );
      })}
    </>
  );
}
