import { ProductForm } from "../ProductForm";

export default function NewProductPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Crear nuevo producto</h1>
        <p className="text-white/70 text-sm mt-1">
          Completa el formulario para agregar un nuevo producto
        </p>
      </div>
      <ProductForm />
    </div>
  )
}