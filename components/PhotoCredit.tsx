const PHOTO = "https://commons.wikimedia.org/wiki/File:Vilnius_Old_Town_Skyline_at_dusk,_Lithuania_-_Diliff.jpg";
const LICENCE = "https://creativecommons.org/licenses/by-sa/3.0/";

const linkStyle = "underline underline-offset-2 hover:text-amber";

// The licence of the Vilnius photo asks for the photographer's name and a link to
// the licence near the pictures, and to say that the photo was changed.
export default function PhotoCredit() {
  return (
    <p className="mt-auto text-sm text-soft">
      Rooms made with AI. City view:{" "}
      <a href={PHOTO} className={linkStyle}>
        photo by David Iliff
      </a>
      , changed,{" "}
      <a href={LICENCE} className={linkStyle}>
        CC BY-SA 3.0
      </a>
      .
    </p>
  );
}
