#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, contracterror, token,
    symbol_short, Address, Env, String, BytesN,
};



#[contracttype]
#[derive(Clone, PartialEq, Eq)]
pub enum DataKey {
    Admin,
    StandName,
    BaguncinhasLeft,
    TotalSold,
    V2Migrated,
    TokenAddress,  
}

#[contracterror]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum StandError {
    NotAdmin = 101,
    InsufficientStock = 202,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct SaleEvent {
    pub customer: Address,
    pub quantity: u32,
    pub total_paid: i128,
    pub order_id: u32,
}

#[contract]
pub struct Baguncinha;

#[contractimpl]
impl Baguncinha {
    // Initialization 
    pub fn init(env: Env, admin: Address, name: String, token_address: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Already initialized");
        }
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::StandName, &name);
        env.storage().instance().set(&DataKey::TokenAddress, &token_address);
        
        env.storage().persistent().set(&DataKey::BaguncinhasLeft, &0u32);
        env.storage().persistent().set(&DataKey::TotalSold, &0u32);
        env.storage().instance().set(&DataKey::V2Migrated, &false);
    }

    // Optimized Sell
    pub fn buy_and_earn(
        env: Env,
        customer: Address,
        quantity: u32,
    ) -> Result<u32, StandError> {
        customer.require_auth();

        // Read storage once
        let mut stock = env.storage().persistent().get(&DataKey::BaguncinhasLeft).unwrap_or(0);
        let mut total_sold = env.storage().persistent().get(&DataKey::TotalSold).unwrap_or(0);

        if stock < quantity {
            return Err(StandError::InsufficientStock);
        }

        // Payment via token
        let token_address: Address = env.storage().instance().get(&DataKey::TokenAddress).unwrap();
        let price = (quantity as i128) * 100_000_000;
        let token_client = token::Client::new(&env, &token_address);
        token_client.transfer(&customer, &env.current_contract_address(), &price);

         // Update state
        stock -= quantity;
        total_sold += quantity as u32;  

        env.storage().persistent().set(&DataKey::BaguncinhasLeft, &stock);
        env.storage().persistent().set(&DataKey::TotalSold, &total_sold);

        // Extend TTL for persistent entries
        env.storage().persistent().extend_ttl(&DataKey::BaguncinhasLeft, 17280, 120960);
        env.storage().persistent().extend_ttl(&DataKey::TotalSold, 17280, 120960);

        // Emit event (avoid double move)
        let customer_clone = customer.clone();
        env.events().publish(
            (symbol_short!("sell"), customer_clone),
            SaleEvent {
                customer,
                quantity,
                total_paid: price,
                order_id: total_sold,
            },
        );

        Ok(total_sold)
    }

    // Upgrade
    pub fn upgrade(env: Env, new_wasm_hash: BytesN<32>) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();
        env.deployer().update_current_contract_wasm(new_wasm_hash);
    }
    
    // Helper: Add stock (admin only)
    pub fn add_stock(env: Env, quantity: u32) -> u32 {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();
        
        let mut stock = env.storage().persistent().get(&DataKey::BaguncinhasLeft).unwrap_or(0);
        stock += quantity;
        env.storage().persistent().set(&DataKey::BaguncinhasLeft, &stock);
        stock
    }
}
