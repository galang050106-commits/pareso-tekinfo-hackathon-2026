import CharacterSlot from "./CharacterSlot";

export default function Angku25DStage({
  companion,
  renderCharacter = null,
  camera = "bust",
}) {
  return (
    <CharacterSlot
      companion={companion}
      renderCharacter={renderCharacter}
      camera={camera}
    />
  );
}
