"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogOverlay,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "./ui/button"
import { Camera, Ghost } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"


export const ProfileDialog = ({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange} >
            <DialogOverlay className="bg-black/10 backdrop-blur-[2px]" />
            <DialogContent className="w-100">
                <DialogTitle>Edit Profile</DialogTitle>
                <div className="py-6 ">
                    <div className="relative w-fit m-auto">

                        <Avatar className="w-32 h-32">
                            <AvatarImage src="https://github.com/shadcn.png" />
                            <AvatarFallback>CN</AvatarFallback>
                        </Avatar>
                        <Button variant={"outline"} className="absolute w-7 h-7  bg-secondary! rounded-full  bottom-2 right-1 cursor-pointer">
                            <Camera />
                        </Button>
                    </div>
                </div>
                <Input type="text" placeholder="Name" />
                <Input type="text" placeholder="Username" />
                <p className="text-center text-xs text-muted-foreground">Your profile helps people recognize you. Your name and username are also used in the Sora app.</p>
                <div className=" gap-3 flex justify-end">
                    <Button variant='outline' className="rounded-full">
                        <span>Cancle</span>
                    </Button>
                    <Button className="rounded-full bg-popover-foreground">
                        <span>Save</span>
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
