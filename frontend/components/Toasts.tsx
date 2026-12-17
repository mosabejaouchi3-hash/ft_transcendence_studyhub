import { toast } from 'sonner';
import { MdCancel } from "react-icons/md";
import Button from './button';

export function SuccessToaster(message: string, id?: string) {
	toast.success(message, {
		toasterId: "toastNormal",
		id: id
	});
}

export function ErrorToaster(message: string) {
	toast.error(message, {
		toasterId: "toastNormal",
		icon: <MdCancel fontSize={20} />
	});
}

export function WarningToaster(message: string) {
	toast.warning(message, {
		toasterId: "toastNormal",
	});
}

export function InfoToaster(message: string) {
	toast.info(message, {
		toasterId: "toastNormal",
	});
}

export function ConfirmToaster(message: string = "Are you sure?", onConfirm: () => Promise<boolean>, successMessage: string) {
	const id = toast(message, {
		classNames: {
			toast: "!border-white !bg-white !block !mt-5 !mx-5",
			title: "!font-semibold !mb-20",
		},
		toasterId: "toastConfirm",
		duration: Infinity,
		action: (
			<Button
				onClick={async () => {
					const CTRL = await onConfirm();
					if (CTRL) SuccessToaster(successMessage)
					toast.dismiss(id)
				}}
				bgColor='bg-(--specific-color)'
				textColor='text-white'
				className='absolute right-4 bottom-4 px-5 self-end cursor-pointer duration-300 hover:scale-95 hover:bg-(--hover-color) border-(--specific-color)'
			>
				confirm
			</Button>
		),
		cancel: (
			<Button
				onClick={() => {
					toast.dismiss(id)
				}}
				bgColor='bg-white'
				textColor='text-black'
				className='absolute right-30 bottom-4 px-5 self-end cursor-pointer duration-300 hover:scale-95 border-black'
			>
				cancel
			</Button>
		),
	});
}