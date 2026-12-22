import { useEffect, useId, useRef } from 'react';

export default function ConfirmationDialog({ title, message, confirmLabel, onConfirm, onClose }) {
	const dialogRef = useRef(null);
	const id = useId();

	useEffect(() => {
		if (!dialogRef.current.open) dialogRef.current.showModal();
	}, []);

	return (
		<dialog
			ref={dialogRef}
			className="collectionDeleteDialog"
			aria-labelledby={`${id}-title`}
			aria-describedby={`${id}-description`}
			onClose={onClose}
		>
			<h2 id={`${id}-title`}>{title}</h2>
			<p id={`${id}-description`}>{message}</p>
			<div className="collectionDeleteActions">
				<button type="button" onClick={() => dialogRef.current.close()} autoFocus>Anuluj</button>
				<button className="collectionDeleteConfirm" type="button" onClick={() => {
					dialogRef.current.close();
					onConfirm();
				}}>{confirmLabel}</button>
			</div>
		</dialog>
	);
}