"use client";
import React from "react";
import { Product } from "@/types/product";
import ProductFormModal from "./ProductFormModal";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductCreated: (newProduct: Product) => void;
}

export default function AddProductModal({
  isOpen,
  onClose,
  onProductCreated,
}: AddProductModalProps) {
  return (
    <ProductFormModal
      isOpen={isOpen}
      mode="add"
      onClose={onClose}
      onSuccess={onProductCreated}
    />
  );
}
