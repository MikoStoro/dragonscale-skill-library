export default function Skill({ skillObject, addButton, removeButton, editButton }) {
  const { name, text, attributes } = skillObject;
  return (
    <div className={`skillCard${addButton || removeButton || editButton ? ' skillCardWithAdd' : ''}`}>
      <div className="skillHeading">
        {addButton}
        {removeButton}
        {editButton}
        <h3 className="skillName">{name}</h3>
      </div>
      {Array.isArray(attributes) && (
        <p className="skillProperties">
          {attributes.map((attribute) => (
            <span key={attribute?.id ?? `${attribute?.name}:${attribute?.value}`}>
              {attribute?.name}: {attribute?.value}
            </span>
          ))}
        </p>
      )}
      <p className="skillDescription">{text}</p>
    </div>
  );
}