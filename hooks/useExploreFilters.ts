import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { GET_PRODUCTS } from '@/lib/graphql/product'
import { fetcherGQL } from '@/lib/fetcher'
import { useSocket } from '@/providers/SocketProvider'

const ITEMS_PER_PAGE = 8
const DEBOUNCE_DELAY = 500

export function useExploreFilters() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const socket = useSocket();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'Todas')
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'))
  const [products, setProducts] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<any>(null)

  const abortControllerRef = useRef<AbortController | null>(null)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!socket) return;

    const eventName = 'row_change:product';

    const handleSocketUpdate = (payload: { op: string, rowData: any }) => {
      const { op, rowData } = payload;
      setProducts((prevProducts) => {
        if (op === 'INSERT') {
          // Evitar duplicados por si acaso
          const exists = prevProducts.find(p => p.id === rowData._id);
          if (exists) return prevProducts;
          // Agregamos al inicio y limitamos para no romper la paginación visual
          rowData.id = rowData._id;
          return [rowData, ...prevProducts].slice(0, ITEMS_PER_PAGE);
        }

        if (op === 'UPDATE') {
          rowData.id = rowData._id;
          return prevProducts.map(p => p.id === rowData._id ? rowData : p);
        }

        if (op === 'DELETE') {
          return prevProducts.filter(p => p.id !== rowData._id);
        }

        return prevProducts;
      });
    };

    socket.on(eventName, handleSocketUpdate);

    // Limpieza: muy importante para evitar fugas de memoria y duplicados
    return () => {
      socket.off(eventName, handleSocketUpdate);
    };
  }, [socket]);

  // Función para cargar productos
  const loadProducts = useCallback(async (page: number) => {
    // Cancelar petición anterior
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Crear nuevo AbortController
    const abortController = new AbortController()
    abortControllerRef.current = abortController

    setIsLoading(true)
    setError(null)

    try {
      const variables = {
        offset: (page - 1) * ITEMS_PER_PAGE,
        limit: ITEMS_PER_PAGE
      }

      const data = await fetcherGQL(GET_PRODUCTS, variables, abortController.signal)
      setProducts(data?.products?.items || [])
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError(err)
        console.error('Error loading products:', err)
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Cargar cuando cambia la página
  useEffect(() => {
    loadProducts(currentPage)
  }, [currentPage, loadProducts])

  // Debounce para actualizar URL (NO para cargar productos)
  const updateURL = useCallback((query: string, category: string, page: number) => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (category && category !== 'Todas') params.set('category', category)
    if (page > 1) params.set('page', page.toString())

    const newURL = `/explorar${params.toString() ? `?${params.toString()}` : ''}`
    router.replace(newURL, { scroll: false })
  }, [router])

  // Debounce para la búsqueda (solo actualiza URL, NO carga productos)
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)

    // Limpiar timer anterior
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    // Nuevo timer solo para actualizar URL
    debounceTimerRef.current = setTimeout(() => {
      setCurrentPage(1)
      updateURL(value, selectedCategory, 1)
    }, DEBOUNCE_DELAY)
  }, [selectedCategory, updateURL])

  // Cambiar categoría
  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category)
    setCurrentPage(1)
    updateURL(searchQuery, category, 1)
  }, [searchQuery, updateURL])

  // Cambiar página
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
    updateURL(searchQuery, selectedCategory, page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [searchQuery, selectedCategory, updateURL])

  // Resetear filtros
  const resetFilters = useCallback(() => {
    setSearchQuery('')
    setSelectedCategory('Todas')
    setCurrentPage(1)
    updateURL('', 'Todas', 1)
  }, [updateURL])

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  // Filtrar productos localmente
  const filteredProducts = products.filter((item: any) => {
    const matchesQuery = searchQuery === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'Todas' || item.category === selectedCategory
    return matchesQuery && matchesCategory
  })

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)

  return {
    searchQuery,
    setSearchQuery: handleSearchChange,
    selectedCategory,
    setSelectedCategory: handleCategoryChange,
    viewMode,
    setViewMode,
    currentPage,
    setCurrentPage: handlePageChange,
    products: filteredProducts,
    totalItems: filteredProducts.length,
    totalPages,
    isLoading,
    error,
    resetFilters,
  }
}