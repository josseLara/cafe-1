import { Loader2 } from "lucide-react"

const Loading = () => {
    return (
        <div className="flex h-screen overflow-hidden bg-transparent">
            <div className="text-center w-full flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="h-12 w-12 animate-spin text-amber-400 mx-auto mb-4" />
                <p className="text-white/70">Cargando...</p>
            </div>
        </div>
    )
}

export default Loading