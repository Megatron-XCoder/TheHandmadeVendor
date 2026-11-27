"use client";
import React from "react";
import { Product } from "@/types/product";
import ProductFormModal from "./ProductFormModal";

interface EditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onProductUpdated: (updated: Product) => void;
}

export default function EditProductModal({
  isOpen,
  onClose,
  product,
  onProductUpdated,
}: EditProductModalProps) {
  return (
    <ProductFormModal
      isOpen={isOpen}
      mode="edit"
      product={product}
      onClose={onClose}
      onSuccess={onProductUpdated}
    />
  );
}
