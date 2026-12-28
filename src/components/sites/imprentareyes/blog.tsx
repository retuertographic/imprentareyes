import Image from "next/image";
import Link from "next/link";
import { POSTS } from "@/lib/content";
import { withBase } from "@/lib/site";

const FORMAT = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const PostDate = ({ date }: { date: string }) => <time dateTime={date}>{FORMAT.format(new Date(`${date}T00:00:00Z`))}</time>;

export function PostGrid() {
  return (
    <ul className="ir-container ir-posts">
      {POSTS.map((p, i) => (
        <li key={p.slug}>
          <Link href={`/blog/${p.slug}/`}>
            {p.image
              ? <Image src={p.image} alt="" width={370} height={278} sizes="(max-width:767px) 100vw, (max-width:991px) 50vw, 370px" loading={i < 3 ? "eager" : "lazy"} />
              // eslint-disable-next-line @next/next/no-img-element
              : <div className="ir-noimg"><img src={withBase("/img/partials/bottom-header/logo-reyes.svg")} width={164} height={70} alt="" loading="lazy" /></div>}
            <PostDate date={p.date} />
            <h2>{p.title}</h2>
            <p>{p.excerpt}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
