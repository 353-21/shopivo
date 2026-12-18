export type UserRole = "seller" | "admin";

export interface Profile {
  id: string;
    full_name: string | null;
      role: UserRole;
        created_at: string;
        }

        export interface Store {
          id: string;
            owner_id: string;
              name: string;
                slug: string;
                  description: string;
                    logo_url: string | null;
                      theme_color: string;
                        created_at: string;
                        }

                        export interface Product {
                          id: string;
                            store_id: string;
                              name: string;
                                description: string;
                                  price: number;
                                    stock: number;
                                      image_url: string | null;
                                        category: string | null;
                                          is_active: boolean;
                                            created_at: string;
                                            }

                                            export type OrderStatus =
                                              | "new"
                                                | "confirmed"
                                                  | "preparing"
                                                    | "shipped"
                                                      | "completed"
                                                        | "cancelled";

                                                        export interface Order {
                                                          id: string;
                                                            store_id: string;
                                                              customer_name: string;
                                                                customer_email: string | null;
                                                                  customer_phone: string;
                                                                    shipping_address: string;
                                                                      payment_method: "cash_on_delivery" | "bank_transfer";
                                                                        payment_status: string;
                                                                          status: OrderStatus;
                                                                            total: number;
                                                                              created_at: string;
                                                                              }

                                                                              export interface OrderItem {
                                                                                id: string;
                                                                                  order_id: string;
                                                                                    product_id: string | null;
                                                                                      product_name: string;
                                                                                        quantity: number;
                                                                                          unit_price: number;
                                                                                          }

                                                                                          export interface Customer {
                                                                                            id: string;
                                                                                              store_id: string;
                                                                                                full_name: string;
                                                                                                  email: string | null;
                                                                                                    phone: string | null;
                                                                                                      created_at: string;
                                                                                                      }